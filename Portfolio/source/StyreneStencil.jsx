//Created by Robert Hamilton
//Creates an alignment stencil cut around a selected path.

if (app.documents.length > 0) {
	var doc = app.activeDocument;
	//if (doc.selection.length > 0) {
		try {	
			app.executeMenuCommand("deselectall");
			app.redraw();
			selectDieline('Stencil');
			redraw();
			var msel = app.activeDocument.selection;
			var mselen = msel.length;
			if (mselen > 0) {
				startBleedDie(36);
			} else {
				alert ('No path was found colored with \"Stencil.\"');
			}
		}
		catch (e) {	
			//alert ('Something went wrong: ' + e);	
			alert ('No \"Stencil\" colored path was found in the document!');	
		}
	//} else {
		//alert ('Nothing was selected.');
	//}
} else { // No active document
	alert('No document is open. \nPlease open a document.');
}
function startBleedDie(theBleed) {
		var useBleed = theBleed;
		
		addSpotLayer('StencilCut', 88.4, 77.01, 0, 0);
		//duplicateSelection("CutOrig", 48.4, 47.01, 0, 0);
		for (ps=(mselen-1); ps>=0; ps--){
			app.executeMenuCommand("deselectall");
			redraw();
			msel[ps].selected = true;
			if (mselen > 0) {
				prepSelection();
				duplicateSelection("DieOrig", 68.4, 57.01, 0, 0);
				selectDieline('DieOrig')
				duplicateSelection("DieBleed", 78.4, 67.01, 0, 0);
				app.redraw();
				expandPath(44,'DieBleed');
				//alert("A");
				prepSelection();
				duplicateSelection("DieOrig", 68.4, 57.01, 0, 0);
				selectDieline('DieOrig');
				duplicateSelection("StencilTemp", 78.4, 67.01, 0, 0);
				doc.layers['DieOrig'].remove();
				doc.layers['DieBleed'].remove();
				app.redraw();
				expandInsidePath(40,'StencilTemp'); //35=approx.1/16, 39=approx.1/32
				//alert("B");
				reStrokeColor('StencilTemp', 'StencilCut');
				//selectDieline('StencilCut');
				//app.executeMenuCommand("group");
				app.executeMenuCommand("deselectall");
				app.redraw();
				selectDieline('Stencil');
				redraw();
			}
		}
		app.executeMenuCommand("deselectall");
/*
		//Illustrator does not know how to keep track of objects
		for (ms=(mselen-1); ms>=0; ms--) {
			//alert(ms);
			mpgItem = msel[ms];
			app.redraw();
			mpgItem.selected = true;
			app.redraw();
			//alert(mpgItem.length);
			//if (ms==0) {break;}//deselect all StencilCut paths

			try {//not working
				for (ps=(mpgItem.length-1); ps>=0; ps--){
					alert (ps);
					if (mpgItem[ps].strokeColor == doc.swatches.getByName('StencilCut').color) {mpgItem[ps].selected = false;}
				}
			}
			catch (e) {
			}

			prepSelection();
			duplicateSelection("DieOrig", 68.4, 57.01, 0, 0);
			selectDieline('DieOrig');
			duplicateSelection("DieBleed", 78.4, 67.01, 0, 0);
			app.redraw();
			expandPath(43.2,'DieBleed');
			//alert("A");
			prepSelection();
			duplicateSelection("DieOrig", 68.4, 57.01, 0, 0);
			selectDieline('DieOrig')
			duplicateSelection("StencilTemp", 78.4, 67.01, 0, 0);
			doc.layers['DieOrig'].remove();
			doc.layers['DieBleed'].remove();
			doc.layers['Stencil'].remove();
			app.redraw();
			expandInsidePath(36,'StencilTemp');
			//alert("B");
			reStrokeColor('StencilTemp', 'StencilCut');
			selectDieline('StencilCut');
			app.executeMenuCommand("group");
			app.executeMenuCommand("deselectall");
			app.redraw();
		}
*/
		//app.executeMenuCommand("compoundPath");

}

function expandInsidePath(theOffset,pathColor) {
		//expand path for bleed
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Add");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		app.executeMenuCommand("ungroup");
		app.executeMenuCommand("noCompoundPath");
		strokeColor(pathColor, false);
		selectDieline(pathColor);
		app.redraw();
			
		useBleed = theOffset;
		var sel = doc.selection;
		var selen = sel.length;
		for (i=(selen-1); i>=0; i--) {
			setPathStyle(sel[i], useBleed);
		}
		app.redraw();
		selectDieline(pathColor)
		app.redraw();
		//Need the inside of this path as a path

		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Outline Stroke");
		app.executeMenuCommand("expandStyle");
		app.executeMenuCommand("ungroup");
		app.executeMenuCommand("noCompoundPath");
		strokeColor("StencilTemp", true);
		app.redraw();
		//need to isolate second from bottom path for each character
/*
		//alert (app.activeDocument.selection.length);
		if (app.activeDocument.selection.length == 2) {
			app.executeMenuCommand("group");
			app.redraw();
			app.executeMenuCommand("Live Pathfinder Intersect");//not working!
			app.redraw();
			app.executeMenuCommand("ungroup");
			app.redraw();
			app.executeMenuCommand("noCompoundPath");
			app.redraw();
			app.executeMenuCommand("expandStyle");
			app.redraw();
		}

//		app.executeMenuCommand("group");
//*		
		app.executeMenuCommand("Live Pathfinder Minus Back");
		app.redraw();
//		app.executeMenuCommand("ungroup");
//		app.executeMenuCommand("noCompoundPath");
		app.redraw();
//		app.executeMenuCommand("expandStyle");
		app.redraw();
//*
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Divide");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		app.executeMenuCommand("ungroup");
		app.executeMenuCommand("noCompoundPath");
		app.redraw();
		
		//app.executeMenuCommand("group");
		//app.executeMenuCommand("Live Pathfinder Divide");
		app.redraw();
		
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Minus Back");
		app.redraw();
		app.executeMenuCommand("ungroup");
		app.executeMenuCommand("noCompoundPath");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
/*
		app.executeMenuCommand("deselectall");
		reStrokeColor("DieOrig", "StencilTemp");
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Exclude");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.executeMenuCommand("deselectall");
		app.redraw();
		selectDieline("StencilTemp");
		
		//combine original path with expanded path
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Add");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		selectDieline("StencilTemp");
		app.executeMenuCommand("ungroup");
*/
		app.redraw();
}
function expandPath(theOffset,pathColor) {
		//expand path for bleed
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Add");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		app.executeMenuCommand("ungroup");
		app.executeMenuCommand("noCompoundPath");
		strokeColor(pathColor, false);
		selectDieline(pathColor);
		app.redraw();

		useBleed = theOffset;
		var sel = doc.selection;
		var selen = sel.length;
		for (i=(selen-1); i>=0; i--) {
			setPathStyle(sel[i], useBleed);
		}
		app.redraw();
		selectDieline(pathColor)
		app.redraw();
		
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Outline Stroke");
		app.executeMenuCommand("expandStyle");
		//app.executeMenuCommand("Expand3");
		app.redraw();

		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Add");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		app.executeMenuCommand("ungroup");
		app.executeMenuCommand("noCompoundPath");
		strokeColor(pathColor, false);
		app.redraw();

		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Exclude");
		app.redraw();
		app.executeMenuCommand("expandStyle");

		app.executeMenuCommand("deselectall");
		reStrokeColor("DieOrig", pathColor);
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Exclude");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.executeMenuCommand("deselectall");
		app.redraw();
		selectDieline(pathColor);
		
		//combine original path with expanded path
		app.executeMenuCommand("group");
		app.executeMenuCommand("Live Pathfinder Add");
		app.redraw();
		app.executeMenuCommand("expandStyle");
		app.redraw();
		selectDieline(pathColor);
		app.executeMenuCommand("ungroup");
		app.redraw();
}
function prepSelection() {
		try {	
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
		}
		catch (e) {	
		}
		try {	
			app.executeMenuCommand("noCompoundPath");
		}
		catch (e) {	
		}
		app.redraw();
}
function selectDieline(theSwatch) {
		app.activeDocument.defaultStrokeColor = app.activeDocument.swatches[theSwatch].color;
		app.executeMenuCommand("Find Stroke Color menu item"); 
}
function copyToFront() {
		app.executeMenuCommand("copy"); 
		app.executeMenuCommand("pasteFront"); 
}
function strokeColor(theColor,delExt) {
	var doc = app.activeDocument;
	var sel = doc.selection;
	var selen = sel.length;
	var pgItem = sel[0];
	app.executeMenuCommand("deselectall");
	redraw();
	for (i=0; i<selen; i++) {
		//alert ('Path ' + i);
		if (delExt && (i != (selen - 2))){
			pgItem = sel[i];
			pgItem.remove();
		} else {
			pgItem = sel[i];
			path.strokeWidth = 1;
			pgItem.strokeColor = doc.swatches.getByName(theColor).color;
			pgItem.fillColor = doc.swatches.getByName("[None]").color;
			pgItem.filled = false;
			pgItem.strokeOverprint = true;
			pgItem.selected = true;
		}
	}
	redraw();
}
function reStrokeColor(origColor, newColor) {
	var doc = app.activeDocument;
	var origLayer = doc.layers[origColor];
	var destinationLayer = doc.layers[newColor];
	selectDieline(origColor);
	redraw();
	var sel = doc.selection;
	var selen = sel.length;
	var pgItem = sel[0];
	app.executeMenuCommand("deselectall");
	redraw();
	for (i=0; i<selen; i++) {
		pgItem = sel[i].duplicate();
		//pgItem.resize (scale, scale, true, true, true, true, scale, Transformation.CENTER)
		pgItem.move(destinationLayer, ElementPlacement.PLACEATEND);
		pgItem.strokeColor = doc.swatches.getByName(newColor).color;
		redraw();
		//alert(newColor);
		pgItem.fillColor = doc.swatches.getByName("[None]").color;
		pgItem.filled = false;
		pgItem.strokeOverprint = true;
		pgItem.selected = true;
	}
	origLayer.remove();
	redraw();
}
function duplicateSelection(theLayer, c, m, y, k) {
	//var scale=100;
	addSpotLayer(theLayer, c, m, y, k);
	var doc = app.activeDocument;
	var destinationLayer = doc.layers[theLayer];
	var sel = doc.selection;
	var selen = sel.length;
	var pgItem = sel[0];
	app.executeMenuCommand("deselectall");
	redraw();
	for (i=0; i<selen; i++) {
		pgItem = sel[i].duplicate();
		//pgItem.resize (scale, scale, true, true, true, true, scale, Transformation.CENTER)
		pgItem.move(destinationLayer, ElementPlacement.PLACEATEND);
		pgItem.strokeColor = doc.swatches.getByName(theLayer).color;
		pgItem.fillColor = doc.swatches.getByName("[None]").color;
		pgItem.filled = false;
		pgItem.strokeOverprint = true;
		pgItem.selected = true;
	}
	redraw();
}
function addSpotLayer(theName, c, m, y, k) {	
	try {	
		theLayer = app.activeDocument.layers.getByName(theName); // if layer exists....
	}
	catch (e) {	
		var newLayer = app.activeDocument.layers.add();	
		newLayer.name = theName;	
	}
	try {	
		theSwatch = app.activeDocument.swatches[theName]; // if swatch exists....	
	}	
	catch (e) {	
		var newSpot = app.activeDocument.spots.add();	
		newSpot.name = theName;	
		var newColor = new CMYKColor();	
		newColor.cyan = c;	
		newColor.magenta = m;	
		newColor.yellow = y;	
		newColor.black = k;	
		newSpot.colorType = ColorModel.SPOT;	
		newSpot.color = newColor;	
		var newSpotColor = new SpotColor();	
		newSpotColor.spot = newSpot;	
	}
	redraw();
}	
function addSpot(theName, c, m, y, k) {	
		try {	
				theSwatch = app.activeDocument.swatches[theName]; // if swatch exists....	
				//addSpot (name+='1', c, m, y, k); // ...add 1 to swatch name	
		}	
		catch (e) {	
				var newSpot = app.activeDocument.spots.add();	
				newSpot.name = theName;	
				var newColor = new CMYKColor();	
				newColor.cyan = c;	
				newColor.magenta = m;	
				newColor.yellow = y;	
				newColor.black = k;	
				newSpot.colorType = ColorModel.SPOT;	
				newSpot.color = newColor;	
				var newSpotColor = new SpotColor();	
				newSpotColor.spot = newSpot;	
		}	
}	
function setPathStyle(path, curBleed) {
	path.strokeCap = StrokeCap.ROUNDENDCAP;
	path.strokeJoin = StrokeJoin.ROUNDENDJOIN;
	path.strokeWidth = (curBleed);
	return path;
}
